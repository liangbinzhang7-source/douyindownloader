import axios from 'axios';

const shortUrl = "https://v.douyin.com/9_kMuel0Pic/";

console.log('测试 axios HEAD 请求');
console.log('URL:', shortUrl);

try {
  const response = await axios.head(shortUrl, {
    maxRedirects: 0,
    validateStatus: (status) => status >= 200 && status < 400,
    timeout: 10000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });
  
  console.log('\n响应状态:', response.status);
  console.log('Headers:', response.headers);
  console.log('location:', response.headers.location);
  console.log('Location:', response.headers.Location);
} catch (error: any) {
  console.log('\n捕获到错误');
  if (axios.isAxiosError(error) && error.response) {
    console.log('响应状态:', error.response.status);
    console.log('location:', error.response.headers?.location);
    console.log('Location:', error.response.headers?.Location);
  } else {
    console.log('错误:', error.message);
  }
}
