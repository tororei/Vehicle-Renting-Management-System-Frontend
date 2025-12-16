import React from 'react';
import Navbar from '../components/home/Navbar';
import HomeHero from './HomeHero';
import CarBrands from '../components/home/CarBrand';
import Footer from '../components/home/Footer';

const Home: React.FC = () => {
    return (
        <div>
            <Navbar />
            <HomeHero />
            <CarBrands />
            <Footer />
        </div>
    );
};

export default Home;