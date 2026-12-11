import React from "react";

import { useMediaQuery } from "react-responsive";

import "./navbar.css";
import Actions from "../../ui/actions/actions";
import NavMenu from "../menu/menu";

interface NavbarProps {
    isNotFound: boolean;
}

export default function Navbar({ isNotFound = false }: NavbarProps) {
    const isCollapsed = useMediaQuery({ query: "(max-width: 1080px)" });

    return (
        <nav id="home" className="navbar">
            <div className="navMainActions">
                <div className="brand">
                    <h1> {"< Radavelli />"} </h1>
                </div>

                {isCollapsed ? (
                    <NavMenu isNotFound={isNotFound} />
                ) : (
                    <Actions isNav={true} isNotFound={isNotFound} />
                )}
            </div>
        </nav>
    );
}
