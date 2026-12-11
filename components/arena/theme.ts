import { Anton, Archivo, JetBrains_Mono } from "next/font/google";
import "./arena.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--ff-anton" });
const archivo = Archivo({ subsets: ["latin"], variable: "--ff-archivo" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--ff-amono" });

/** Put on the root element of every exported arena component (fonts + theme vars). */
export const AR = `ar ${anton.variable} ${archivo.variable} ${mono.variable}`;
