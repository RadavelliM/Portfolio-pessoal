import React, { useEffect, Suspense } from "react";

const Loader = React.lazy(() => import("../../ui/loader/loader"));

import DivisorSpace from "../../ui/divisorSpace/divisorSpace";
import Navbar from "../../components/navbar/navbar";
import HeroSection from "../../components/heroSection/heroSection";
import About from "../../components/about/about";
import TechStack from "../../components/techStack/techStack";
import Projects from "../../components/projects/projects";
import Education from "../../components/education/education";

const SoftSkills = React.lazy(
    () => import("../../components/skills/softskills")
);
const Languages = React.lazy(
    () => import("../../components/languages/languages")
);
const Contact = React.lazy(() => import("../../components/contact/contact"));
const Footer = React.lazy(() => import("../../components/footer/footer"));

export default function SPA() {
    useEffect(() => {
        window.document.title = "Portfólio Henrique";
    }, []);

    return (
        <main className="container">
            <Navbar isNotFound={false} />
            <Suspense fallback={<div>Carregando...</div>}>
                <HeroSection />
            </Suspense>
            <DivisorSpace space="100px" />
            <About />
            <DivisorSpace space="100px" />
            <TechStack />
            <DivisorSpace space="100px" />
            <Projects />
            <DivisorSpace space="100px" />
            <Education />
            <DivisorSpace space="100px" />

            <Suspense fallback={<Loader />}>
                <SoftSkills />
            </Suspense>
            <DivisorSpace space="100px" />
            <Suspense fallback={<Loader />}>
                <Languages />
            </Suspense>
            <DivisorSpace space="100px" />
            <Suspense fallback={<Loader />}>
                <Contact />
            </Suspense>
            <DivisorSpace space="100px" />
            <Suspense fallback={<Loader />}>
                <Footer />
            </Suspense>
        </main>
    );
}
