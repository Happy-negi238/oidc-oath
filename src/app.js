import express, { urlencoded } from "express";
import authRouter from "./modules/auth/auth.routes.js";
import path from "node:path";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true}));
app.use("/", authRouter);


app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
});

export default app;
