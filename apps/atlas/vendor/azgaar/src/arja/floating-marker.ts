import type {Marker} from "@/model/story/markers-generator";
export const isFloatingIsland=(m:Marker)=>!m.hidden && m.tags?.includes("isla-flotante") && ["islas-flotantes","islas-flotantes-prueba"].includes(m.type);
