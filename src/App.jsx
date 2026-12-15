import { useState } from "react";
import axios from "axios";
import "./assets/style.css";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function App() {
  /* 管理登入驗證狀態 */
  const [isAuth, setIsAuth] = useState(false);

  /* 儲存登入表單資料 */
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  /* 儲存產品列表 */
  const [products, setProducts] = useState([]);

  /* 儲存目前選取的產品 */
  const [temProduct, setTemProduct] = useState(null);

  /* 更新表單欄位 */
  const handleInputChange = (e) => {
    const { value, name } = e.target;
    setFormData((preData) => ({
      ...preData,
      [name]: value,
    }));
  };

  /* 向 API 取得產品列表 */
  const getProduct = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`);
      setProducts(res.data.products);
    } catch (error) {
      console.log(error.response);
    }
  };

  /* 送出登入表單 */
  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/admin/signin`, formData);
      const { expired, token } = res.data;
      document.cookie = `hexToken=${token};expires=${new Date(expired).toUTCString()};`;
      axios.defaults.headers.common["Authorization"] = token;
      setIsAuth(true);
      getProduct();
    } catch (error) {
      setIsAuth(false);
      console.dir(error.response.data.message);
    }
  };

  /* 驗證目前登入狀態 */
  const checkLogin = async () => {
    try {
      const token = document.cookie
        .split(";")
        .find((row) => row.trim().startsWith("hexToken="))
        ?.split("=")[1];

      axios.defaults.headers.common.Authorization = token;

      const res = await axios.post(`${API_BASE}/api/user/check`);
      console.log(res.data);
    } catch (error) {
      console.log(error.response);
    }
  };

  return (
    <>
      {isAuth ? (
        <div className="container">
          <button
            type="button"
            className="btn btn-danger my-5"
            onClick={() => checkLogin()}
          >
            確認是否登入
          </button>
          <div className="row">
            <div className="col-md-6">
              <h2>產品列表</h2>
              <table>
                <thead>
                  <tr>
                    <th>產品名稱</th>
                    <th>原價</th>
                    <th>售價</th>
                    <th>是否啟用</th>
                    <th>查看細節</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>{item.origin_price}</td>
                      <td>{item.price}</td>
                      <td>{item.is_enabled ? "啟用" : "未啟用"}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => setTemProduct(item)}
                        >
                          查看細節
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="col-md-6">
              <h2>單一產品細節</h2>
              {temProduct ? (
                <div className="card">
                  <img src={temProduct.imageUrl} alt="" />
                  <div className="card-body">
                    <h5 className="card-title">{temProduct.title}</h5>
                    <p className="card-text">
                      商品描述：{temProduct.description}
                    </p>
                    <p className="card-text">商品內容：{temProduct.content}</p>
                    <div className="d-flex">
                      <p className="card-text text-secondary">
                        <del>{temProduct.origin_price}</del>
                      </p>
                      元 / {temProduct.price} 元
                    </div>
                  </div>
                </div>
              ) : (
                <p>請選擇商品</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="container login">
          <h1>請先登入</h1>
          <form className="form-floating" onSubmit={(e) => onSubmit(e)}>
            <div className="form-floating mb-3">
              <input
                type="email"
                className="form-control"
                name="username"
                placeholder="name@example.com"
                onChange={(e) => handleInputChange(e)}
              />
              <label htmlFor="username">Email address</label>
            </div>
            <div className="form-floating mb-3">
              <input
                type="password"
                className="form-control"
                name="password"
                placeholder="Password"
                onChange={(e) => handleInputChange(e)}
              />
              <label htmlFor="password">Password</label>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              登入
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default App;
