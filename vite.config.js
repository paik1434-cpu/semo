import { defineConfig } from "vite"; import react from "@vitejs/plugin-react"; import tw from "@tailwindcss/vite"; import path from "path";
export default defineConfig({ plugins:[react(),tw()], resolve:{alias:{"@":path.resolve("src")}}, base:"./",
  build:{outDir:"app/dist",emptyOutDir:true,chunkSizeWarningLimit:2000} });
