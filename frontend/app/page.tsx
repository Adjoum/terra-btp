import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { Process } from "@/components/Process";
import { Projects } from "@/components/Projects";
import { Services } from "@/components/Services";
import { Stats } from "@/components/Stats";
import { Testimonials } from "@/components/Testimonials";
import { getProjects, getServices, getTestimonials } from "@/lib/api";

export default async function Home() {
  const [services, projects, testimonials] = await Promise.all([
    getServices(),
    getProjects(),
    getTestimonials(),
  ]);

  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Stats />
      <Services services={services} />
      <Projects projects={projects} />
      <Process />
      <Testimonials items={testimonials} />
      <Contact />
      <Footer />
    </main>
  );
}
