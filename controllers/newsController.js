const axios = require('axios');

const getTechNews = async (req, res, next) => {
  try {
    const response = await axios.get(
      `https://newsapi.org/v2/top-headlines?category=technology&apiKey=${process.env.NEWS_API_KEY}`
    );
    
    if (!response.data.articles) {
      const error = new Error('No news available');
      error.status = 404;
      return next(error);
    }
    
    res.json(response.data.articles.slice(0, 5));
  } catch (err) {
    if (err.response) {
      const error = new Error('Error fetching news from external API');
      error.status = 500;
      return next(error);
    }
    next(err);
  }
};

module.exports = { getTechNews };