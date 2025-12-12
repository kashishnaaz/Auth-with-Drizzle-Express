import jwt from 'jsonwebtoken';

export const authenticationMiddleware = async (req, res, next) => {
    try {
        const tokenHeader = req.headers['authorization'];
        if (!tokenHeader) {
          return next();
        }
        if(!tokenHeader.startsWith('Bearer ')){
          return res
          .status(400)
          .json({ error: 'Authentication header must start with bearer' });
       }
       const token = tokenHeader.split(' ')[1];
        const decoded= jwt.verify(token,process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        next();
    }
}

export const ensureAuthenticated = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
}

export const restrictToRole = function (role) {
    return function (req, res, next) {
        if (req.user.role !== role) {
            return res
            .status(403)
            .json({ error: 'you are not authorized to access this resource' });
        }
        return next();
    };
}