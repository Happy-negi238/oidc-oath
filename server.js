import app from "./src/app.js";

const PORT = process.env.PORT || 8000;

const start = async () =>{
    app.listen(PORT, () => {
        console.log(`Server is running on PORT: ${PORT}`);
    })
}

start().catch((err) => {
    console.log(`Failed to start server: ${err}`);
})
