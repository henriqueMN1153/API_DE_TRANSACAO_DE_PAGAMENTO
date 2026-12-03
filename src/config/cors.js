const CorsOPTIONS = {
    origin: "*" ,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}
export default CorsOPTIONS;