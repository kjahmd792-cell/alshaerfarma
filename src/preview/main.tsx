import { createRoot } from "react-dom/client"
import { RouterProvider } from "@tanstack/react-router"
import { previewRouter } from "./router"
import "@/styles.css"

const root = document.getElementById("root")

if (root) createRoot(root).render(<RouterProvider router={previewRouter} />)
