import React from "react";
import { Link } from "react-router-dom";

import Div from "./styledActions";

import type { IndexProps } from "../../types/types";

const navItems: IndexProps[] = [
    { label: "Início", href: "#home" },
    { label: "Sobre", href: "#about" },
    { label: "Skills", href: "#techStack" },
    { label: "Projetos", href: "#projects" },
    { label: "Formação", href: "#education" },
    { label: "Soft Skills", href: "#softSkills" },
    { label: "Contato", href: "#contact" }
];

const navbarItems: IndexProps[] = [
    { label: "Sobre", href: "#about" },
    { label: "Skills", href: "#techStack" },
    { label: "Projetos", href: "#projects" },
    { label: "Formação", href: "#education" },
    { label: "Soft Skills", href: "#softSkills" },
    { label: "Contato", href: "#contact" }
];

export default function Actions({
    isNav = false,
    isNotFound = false
}: {
    isNav?: boolean;
    isNotFound?: boolean;
}) {
    const iteration = isNav ? navbarItems : navItems;

    return isNotFound ? (
        <Div isNav={isNav} className="navActions">
            {" "}
            <Link to="/" className="linkTo">
                Página inicial
            </Link>{" "}
        </Div>
    ) : (
        <Div isNav={isNav} className="navActions">
            {iteration.map((itens: IndexProps, index: number) => (
                <a key={index} href={itens.href}>
                    {itens.label}{" "}
                </a>
            ))}
        </Div>
    );
}
