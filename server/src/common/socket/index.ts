import {Server as HttpServer} from 'http';
import {Server} from 'socket.io';
import logger from "../config/logger";


let io:Server;
export const intializeSocket= (server:HttpServer) => {
    io = new Server(server,{
        cors:{
            origin:"*",
            credentials:true,
            methods:["GET","POST","PUT","DELETE"],
        }
    });
    io.on("connection",(socket) =>{
        logger.info("A user connected",{socketId:socket.id})

        socket.on("disconnect",()=>{
            logger.info("User disconnected",{socketId:socket.id})
        })

    })
    return io;
}

export const getIO = () => {
    if(!io){
        throw new Error("Socket server not initialized");
    }
    return io;
}