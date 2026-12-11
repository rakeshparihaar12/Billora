import jwt from "jsonwebtoken"

export default function auth(req,res,next){
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7):null;

    if (!token) return res.status(401).json({message:"Login required"});

    try {
        const {shopId} = jwt.verify(token,process.env.JWT_SECRET);
        req.shopId=shopId
        next()
    } catch{
       res.status(401).json({ message: "Session expire ho gaya, dobara login karo." });
    }
}