from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import (
    ForumComment,
    ForumCommentReaction,
    ForumPost,
    ForumReaction,
)
from app.schemas import (
    CommentCreate,
    CommentOut,
    PostCreate,
    PostOut,
    ReactionCreate,
)

router = APIRouter(tags=["forum"])


@router.get("/forum/posts", response_model=list[PostOut])
async def list_posts(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(ForumPost).order_by(ForumPost.created_at.desc()))
    posts = res.scalars().all()

    # Comptage commentaires
    counts = dict(
        (
            await db.execute(
                select(ForumComment.post_id, func.count(ForumComment.id)).group_by(
                    ForumComment.post_id
                )
            )
        ).all()
    )
    # Agregation reactions par emoji
    react_rows = (
        await db.execute(
            select(
                ForumReaction.post_id,
                ForumReaction.emoji,
                func.count(ForumReaction.id),
            ).group_by(ForumReaction.post_id, ForumReaction.emoji)
        )
    ).all()
    reactions: dict[int, dict[str, int]] = {}
    for pid, emoji, n in react_rows:
        reactions.setdefault(pid, {})[emoji] = n

    out = []
    for p in posts:
        out.append(
            PostOut(
                id=p.id,
                author_name=p.author_name,
                content=p.content,
                created_at=p.created_at,
                comment_count=counts.get(p.id, 0),
                reactions=reactions.get(p.id, {}),
            )
        )
    return out


@router.post(
    "/forum/posts", response_model=PostOut, status_code=status.HTTP_201_CREATED
)
async def create_post(payload: PostCreate, db: AsyncSession = Depends(get_db)):
    post = ForumPost(**payload.model_dump())
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return PostOut(
        id=post.id,
        author_name=post.author_name,
        content=post.content,
        created_at=post.created_at,
        comment_count=0,
        reactions={},
    )


@router.get("/forum/posts/{post_id}/comments", response_model=list[CommentOut])
async def list_comments(post_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(ForumComment)
        .where(ForumComment.post_id == post_id)
        .order_by(ForumComment.created_at.asc())
    )
    comments = res.scalars().all()

    react_rows = (
        await db.execute(
            select(
                ForumCommentReaction.comment_id,
                ForumCommentReaction.emoji,
                func.count(ForumCommentReaction.id),
            ).group_by(
                ForumCommentReaction.comment_id, ForumCommentReaction.emoji
            )
        )
    ).all()
    reactions: dict[int, dict[str, int]] = {}
    for cid, emoji, n in react_rows:
        reactions.setdefault(cid, {})[emoji] = n

    return [
        CommentOut(
            id=c.id,
            post_id=c.post_id,
            parent_id=c.parent_id,
            author_name=c.author_name,
            content=c.content,
            created_at=c.created_at,
            reactions=reactions.get(c.id, {}),
        )
        for c in comments
    ]


@router.post(
    "/forum/comments/{comment_id}/react", status_code=status.HTTP_201_CREATED
)
async def react_comment(
    comment_id: int,
    payload: ReactionCreate,
    db: AsyncSession = Depends(get_db),
):
    comment = await db.get(ForumComment, comment_id)
    if not comment:
        raise HTTPException(404, "Commentaire introuvable.")
    db.add(ForumCommentReaction(comment_id=comment_id, emoji=payload.emoji))
    await db.commit()
    rows = (
        await db.execute(
            select(ForumCommentReaction.emoji, func.count(ForumCommentReaction.id))
            .where(ForumCommentReaction.comment_id == comment_id)
            .group_by(ForumCommentReaction.emoji)
        )
    ).all()
    return {"reactions": {emoji: n for emoji, n in rows}}


@router.post(
    "/forum/posts/{post_id}/comments",
    response_model=CommentOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_comment(
    post_id: int, payload: CommentCreate, db: AsyncSession = Depends(get_db)
):
    post = await db.get(ForumPost, post_id)
    if not post:
        raise HTTPException(404, "Publication introuvable.")
    if payload.parent_id is not None:
        parent = await db.get(ForumComment, payload.parent_id)
        if not parent or parent.post_id != post_id:
            raise HTTPException(400, "Commentaire parent invalide.")
    comment = ForumComment(post_id=post_id, **payload.model_dump())
    db.add(comment)
    await db.commit()
    await db.refresh(comment)
    return comment


@router.post(
    "/forum/posts/{post_id}/reactions", status_code=status.HTTP_201_CREATED
)
async def react(
    post_id: int, payload: ReactionCreate, db: AsyncSession = Depends(get_db)
):
    post = await db.get(ForumPost, post_id)
    if not post:
        raise HTTPException(404, "Publication introuvable.")
    db.add(ForumReaction(post_id=post_id, emoji=payload.emoji))
    await db.commit()
    return {"ok": True}