import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {

        const authHeader = req.headers.authorization || '';
        const [scheme, tokenFromHeader] = authHeader.split(' ');
        const tokenFromCookie = req.cookies?.access_token;

        const token = scheme === "Bearer" && tokenFromHeader ? tokenFromHeader : tokenFromCookie;

        if(!token) return res.status(401).json({message: "Missing or invalid Authorization"})

            try {
                const decode = jwt.verify(token, process.env.TOKEN);
                req.user = {id: decode.id, email: decode.email};
                next()
            } catch (err) {
                if(err.name === 'TokenExpiredError') return res.status(401).json({message: "Access token Expired"});
                return res.status(401).json({message: "Invalid token"});
            }
}