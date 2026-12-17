import React from "react"; import { createRoot } from "react-dom/client"; import { MotionConfig } from "motion/react";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"; import "./index.css"; import App from "./App";
createRoot(document.getElementById("root")).render(<MotionConfig reducedMotion="user"><App /></MotionConfig>);
