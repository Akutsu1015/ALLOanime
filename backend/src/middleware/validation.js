import Joi from 'joi';

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors
      });
    }
    
    next();
  };
};

// Schémas de validation
export const schemas = {
  register: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  
  createAnime: Joi.object({
    title: Joi.string().required(),
    title_vo: Joi.string().optional().allow(''),
    description: Joi.string().required(),
    long_description: Joi.string().optional().allow(''),
    year: Joi.number().integer().min(1900).max(2100).required(),
    episodes: Joi.number().integer().min(1).default(1),
    duration: Joi.string().default('24 min'),
    status: Joi.string().valid('ongoing', 'completed', 'upcoming').default('ongoing'),
    categories: Joi.array().items(Joi.string()).min(1).required(),
    languages: Joi.array().items(Joi.string()).min(1).required(),
    license_type: Joi.string().valid('personal', 'public-domain', 'creative-commons', 'owned').optional().default('personal')
  }),
  
  updateAnime: Joi.object({
    title: Joi.string().optional(),
    title_vo: Joi.string().optional().allow(''),
    description: Joi.string().optional(),
    long_description: Joi.string().optional().allow(''),
    year: Joi.number().integer().min(1900).max(2100).optional(),
    episodes: Joi.number().integer().min(1).optional(),
    duration: Joi.string().optional(),
    status: Joi.string().valid('ongoing', 'completed', 'upcoming').optional(),
    rating: Joi.number().min(0).max(5).optional(),
    categories: Joi.array().items(Joi.string()).optional(),
    languages: Joi.array().items(Joi.string()).optional()
  }),
  
  rating: Joi.object({
    rating: Joi.number().min(0).max(5).required(),
    review: Joi.string().max(1000).optional().allow('')
  })
};
