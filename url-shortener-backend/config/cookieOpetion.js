
const cookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: 'lax',
  maxAge: 3600000,
  path: '/'
};

module.exports = cookieOptions;