export const createServiceHandler = (...services) => (operation, status = 200) => async (req, res, next) => {
  try {
    const serviceModule = services.find(service => typeof service[operation] === 'function');
    if (!serviceModule) {
      throw new Error(`Service operation "${operation}" was not found.`);
    }
    const data = await serviceModule[operation]({
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user
    });
    res.status(status).json({
      success: true,
      message: data.message,
      data,
      ...data
    });
  } catch (error) {
    next(error);
  }
};
