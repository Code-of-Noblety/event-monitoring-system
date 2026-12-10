import app from "./app.js";

// Start server
const port = process.env.PORT ?? 3000

app.listen(port as number, '0.0.0.0', () => {
    console.log(`App listening at http://localhost:${port}`);
});
