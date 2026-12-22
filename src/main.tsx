import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./main.css";
import App from "./App";

console.log(
    "%cAplicação desenvolvida com React + TypeScript + Vite + Webgl + CSS",
    "font-size: 40px; color: #a700e3; text-align: center;"
);

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Elemento raiz #root não encontrado.");
}

createRoot(rootElement).render(
    <StrictMode>
        <App />
    </StrictMode>
);
