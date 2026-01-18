import { Server } from "socket.io"


let connections = {};
let messages = {};
let timeOnline = {};

export const initilizeSocket = (server)=>{
    const io = new Server(server,{
        cors:{
            origin:"*",
            methods:["GET","POST","PUT","DELETE"],
            allowedHeaders:["*"],
            credentials:true
        }
    });

    io.on("connection",(socket)=>{
        socket.on("join-call",(path)=>{

            if (connections[path]==undefined) {
                 connections[path] =[];
            }
            connections[path].push(socket.id);
            timeOnline[socket.id] = new Date();

            // connections[path].array.forEach(element => {
            //     io.to(element);
            // });

            for (let index = 0; index < connections[path].length; index++) {
               io.to(connections[path][index]).emit("user-joined",socket.id,connections[path]);
                
            }

            if (messages[path] !== undefined) {
                for (let index = 0; index < messages[path].length; ++index) {
                    io.to(socket.id).emit("chat-message",messages[path][index]['data'],
                        messages[path][index]['sender'],messages[path][index]['socket-id-sender']
                    )                    
                }
            }
        })

        socket.on("signal",(toId,message)=>{
        io.to(toId).emit("signal",socket.id,message);
    });

    socket.on("chat-message",(data,sender)=>{
        const[matchingRoom,found] = Object.entries(connections).reduce(([room,isfound],[roomKey,roomValue])=>{
            if (!isfound && roomValue.includes(socket.id)) {
                return [roomKey,true];
            }
            return [room,isfound]
        },['',false]);

        if (found === true) {
            if (messages[matchingRoom] === undefined) {
                messages[matchingRoom] =[];
            }
            messages[matchingRoom].push({'sender':sender,'data':data,"socket-id-sender":socket.id});
            console.log("message",matchingRoom,":",sender,data);
            connections[matchingRoom].forEach(element => {
                io.to(element).emit("chat-message",data,sender,socket.id)
            });
        }
    })

    socket.on("disconnect",()=>{
        var diff = Math.abs(timeOnline[socket.id]- new Date());

        var key 

        for(const[k,v] of JSON.parse(JSON.stringify(Object.entries(connections)))){
            for(let a =0;a<v.length;++a){
                if (v[a]==socket.id) {
                    key = k;
                    for (let index = 0; index < connections[key].length; ++index) {
                        io.to(connections[key][index]).emit("user-left",socket.io);                        
                    }
                    var index = connections[key].indexOf(socket.io);
                    connections[key].splice(index,1);
                    if (connections[key].length ==0 ) {
                        delete connections[key];
                    }
                }
            }
        }
    })

    });


    return io;
}

