export default () => ({
  port: process.env.PORT || 3000,
  postgres_url: process.env.DATABASE_URL,
  jwt: {
    secret: process.env.JWT_SECRET,
  },
});
