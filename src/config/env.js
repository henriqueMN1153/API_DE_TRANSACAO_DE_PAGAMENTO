import dotenv from 'dotenv';

dotenv.config();


export default{
    PORT : process.env.PORT,
    IP: process.env.IP,
    JUNTOS_SE_FAZ_BASE_URL: process.env.JUNTOS_SE_FAZ_BASE_URL,
    JUNTOS_SE_FAZ_TOKEN: process.env.JUNTOS_SE_FAZ_TOKEN,
    JWT_SECRET: process.env.JWT_SECRET 
}