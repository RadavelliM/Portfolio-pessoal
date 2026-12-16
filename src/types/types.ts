import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import type { MotionProps } from "framer-motion";

export interface FormFieldProps {
    type: "text" | "email" | "textarea";
    name: string;
    id: string;
    label: string;
}

export interface CourseInfo {
    name: string;
    platform: string;
    description: string;
    situation?: string;
    link?: string;
    certificate?: string;
}

export interface GraduationProps {
    img: ReactNode;
    title: string;
    link?: string;
    txt: string;
}

export interface IndexProps {
    [key: string]: string;
}

export interface NavbarProps {
    isNotFound: boolean;
}

export interface Project {
    nome: string;
    img: string;
    texto: string;
    link: string;
    stack: string[];
}

export interface Tech {
    title: string;
    icon: IconType;
    techs: string[];
}

export type Download = {
    className: string;
    buttonClass: string;
    initial: MotionProps["initial"];
    animate: MotionProps["whileInView"];
    transition: MotionProps["transition"];
};

export interface Icons {
    title: string;
    link: string;
    IconNormal: ReactNode;
    IconFooter: ReactNode;
}
