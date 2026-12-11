import React from "react";

import { motion } from "framer-motion";

import { FaBook, FaBookOpen, FaCertificate } from "react-icons/fa";
import { LuComputer } from "react-icons/lu";

import styles from "./course.module.css";

const coursesInfo = [
    {
        name: "JavaScript, React & TypeScript",
        platform: "Udemy",
        description:
            "Manipulação de DOM, async/await, consumo e criação de APIs REST.",
        situation: "Em Progresso"
    },
    {
        name: "Git & GitHub",
        platform: "Udemy",
        description:
            "Controle de versão, branchs, versionamento, rebase, servidores e commits.",
        certificate: "Certificado",
        link: "https://udemy-certificate.s3.amazonaws.com/image/UC-40bb2c83-ea7d-4302-b028-8aa38efbec26.jpg"
    }
];

type CourseInfo = {
    name: string;
    platform: string;
    description: string;
    situation?: string;
    link?: string;
    certificate?: string;
};

function CoursesCard({
    name,
    platform,
    description,
    situation,
    link,
    certificate
}: CourseInfo) {
    const iconClass = styles.graduationIcon;

    return (
        <motion.div
            className={styles.courseBox}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 2, delay: 1 }}
        >
            <p>
                <span className={styles.first}>
                    <FaBook className={iconClass} />
                </span>
                Curso: <span className={styles.second}>{name}</span>
            </p>

            <p>
                <span className={styles.first}>
                    <LuComputer className={iconClass} />
                </span>
                Plataforma: <span className={styles.second}>{platform}</span>
            </p>

            <p>
                <span className={styles.first}>
                    <FaBookOpen className={iconClass} />
                </span>
                Descrição: <span className={styles.second}>{description}</span>
            </p>

            {situation ? (
                <p>
                    <span className={styles.first}>
                        <FaCertificate className={iconClass} />
                    </span>
                    Situação: <span className={styles.second}>{situation}</span>
                </p>
            ) : (
                <p>
                    <span className={styles.first}>
                        <FaCertificate className={iconClass} />
                    </span>
                    Situação:{" "}
                    <span className={styles.second}>
                        <a href={link} target="_blank" rel="noreferrer">
                            {certificate}
                        </a>
                    </span>
                </p>
            )}
        </motion.div>
    );
}

export default function Courses() {
    return (
        <div className={styles.coursesInfo}>
            <motion.h1
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 2 }}
            >
                {" "}
                Cursos Complementares
            </motion.h1>

            <div className={styles.courses}>
                {coursesInfo.map((info, index) => (
                    <motion.div key={index}>
                        <CoursesCard
                            key={index}
                            name={info.name}
                            platform={info.platform}
                            description={info.description}
                            situation={info.situation}
                            link={info.link}
                            certificate={info.certificate}
                        />
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
