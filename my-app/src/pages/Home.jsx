import React from 'react';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const products = [
    {
      id: 1,
      name: "Iphone 15 pro",
      price: 45990,
      image: "https://avatars.mds.yandex.net/get-mpic/12390410/2a000001921eb1e965265a7ba5b333a5882a/orig"
    },
    {
      id: 2,
      name: "Macbook Air",
      price: 89990,
      image: "https://avatars.mds.yandex.net/get-mpic/7467475/2a0000018a85505b6c16f126d2184511289c/orig"
    },
    {
      id: 3,
      name: "Наушники Sony",
      price: 64990,
      image: "https://img.mvideo.ru/Pdb/50038495b.jpg"
    },
    {
      id: 4,
      name: "Apple watch",
      price: 78990,
      image: "https://avatars.mds.yandex.net/i?id=15d2f0b844b2a1374ea229d51a7b37fa_l-15406506-images-thumbs&n=13"
    },
    {
      id: 5,
      name: "Ipad Air",
      price: 54990,
      image: "https://avatars.mds.yandex.net/i?id=775c52f0e3f051e9086455d659bcc591_l-4290022-images-thumbs&n=13"
    },
    {
      id: 6,
      name: "Наушники Apple AirPods",
      price: 19990,
      image: "https://avatars.mds.yandex.net/i?id=39e76f7a6343481e58ccc02c5213c38640d6d986-5883552-images-thumbs&n=13"
    }
  ];

  return (
    <div className="page">
      <h2>Каталог товаров</h2>
      <div className="products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Home;