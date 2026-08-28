import jwt from "jsonwebtoken"

const genToken=async(userId)=>{

    try{

        console.log("JWT_SECRET:", process.env.JWT_SECRET);
        console.log("USER_ID:", userId);

        const token= jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:"7d"})

        console.log("GENERATED TOKEN:", token);

        return token

    }catch (error){

        console.log("JWT ERROR:", error);

    }

}

export default genToken