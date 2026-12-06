import z from "zod";

const UsuarioSchema = z.object({
    nome: z.string().trim().toLowerCase().min(1, {message: "O nome é obrigatório."}),
    email: z.string().min(1, {message: "O email é obrigatório."}).email({message: "Insira um email válido"}),
    password: z.string().min(1, {message: "A senha é obrigatória."}).min(8, {message: "A senha deve ter pelo menos 8 caracteres"}).max(12, {message: "A senha deve ter no máximo 12 caracteres"})
});


export default UsuarioSchema;