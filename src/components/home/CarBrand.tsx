import React from 'react';

const CarBrands: React.FC = () => {
    const carBrands = [
        { 
            name: 'BMW', 
            logo: 'https://images.unsplash.com/photo-1680844540129-48dacc7d5d88?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8Y2FyJTIwbG9nb3xlbnwwfHwwfHx8MA%3D%3D' 
        },
        { 
            name: 'Mercedes', 
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Logo.svg/1200px-Mercedes-Logo.svg.png' 
        },
        { 
            name: 'Audi', 
            logo: 'https://images.unsplash.com/photo-1610475426528-f5565ecca5bb?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXVkaSUyMGxvZ298ZW58MHx8MHx8fDA%3D' 
        },
        { 
            name: 'Toyota', 
            logo: 'https://images.unsplash.com/photo-1669109777226-73e0ce597658?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dG95b3RhJTIwbG9nb3xlbnwwfHwwfHx8MA%3D%3D' 
        },
        { 
            name: 'Honda', 
            logo: 'https://images.unsplash.com/photo-1728230031356-23a222358719?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aG9uZGElMjBsb2dvfGVufDB8fDB8fHww' 
        },
        { 
            name: 'Ford', 
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Ford_Motor_Company_Logo.svg/1200px-Ford_Motor_Company_Logo.svg.png' 
        },
        { 
            name: 'Nissan', 
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Nissan_2020_logo.svg/1200px-Nissan_2020_logo.svg.png' 
        },
        { 
            name: 'Hyundai', 
            logo: 'https://images.unsplash.com/photo-1588036873025-7261a5647adf?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8aHl1bmRhaSUyMGxvZ298ZW58MHx8MHx8fDA%3D' 
        }
    ];

    return (
        <>
            <style>
                {`
                    .brands-grid::-webkit-scrollbar {
                        display: none;
                    }
                    .brands-grid {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                `}
            </style>

            <section className="py-8 bg-gray-50">
                <div className="max-w-7xl mx-auto px-5">
                    <h2 className="text-center text-2xl font-bold text-gray-800 mb-5">
                        Our Premium Fleet Includes
                    </h2>
                    <div className="brands-grid flex justify-center items-center gap-5 flex-nowrap overflow-x-auto py-3 h-20">
                        {carBrands.map((brand, index) => (
                            <div 
                                key={index} 
                                className="brand-box flex-shrink-0 bg-white rounded-md shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center h-[60px] w-[120px]"
                            >
                                <img 
                                    src={brand.logo} 
                                    alt={`${brand.name} logo`}
                                    className="brand-logo w-full h-full object-contain p-3 grayscale hover:grayscale-0 transition-all duration-300 hover:scale-105"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};

export default CarBrands;