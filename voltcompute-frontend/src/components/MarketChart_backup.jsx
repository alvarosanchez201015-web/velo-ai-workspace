import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { time: '00:00', price: 1.85 },
    { time: '04:00', price: 1.82 },
    { time: '08:00', price: 1.95 },
    { time: '12:00', price: 2.15 },
    { time: '16:00', price: 2.05 },
    { time: '20:00', price: 1.90 },
    { time: '24:00', price: 1.88 },
];

const MarketChart = () => {
    // Initial 24h data
    const [chartData, setChartData] = React.useState([
        { time: '00:00', price: 1.85 },
        { time: '04:00', price: 1.82 },
        { time: '08:00', price: 1.95 },
        { time: '12:00', price: 2.15 },
        { time: '16:00', price: 2.05 },
        { time: '20:00', price: 1.90 },
        { time: '24:00', price: 1.88 },
    ]);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setChartData(prevData => {
                const last = prevData[prevData.length - 1];
                // Random fluctuation +/- 0.05
                const change = (Math.random() - 0.5) * 0.1;
                const newPrice = Math.max(1.5, Math.min(3.0, last.price + change));

                // For simplified visual demo, we just update the last point continuously 
                // or shift if we wanted a "moving" window, but this is cleaner for the aesthetic
                // Let's make the last point "live"
                const newData = [...prevData];
                newData[newData.length - 1] = { ...last, price: newPrice };
                return newData;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-[#22282F] border border-[#273140] rounded-2xl p-8 h-full flex flex-col">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h3 className="text-white text-lg font-bold">H100 Price Index</h3>
                    <p className="text-gray-400 text-xs font-medium mt-1">Average market rate (24h)</p>
                </div>
                <div className="flex bg-[#191C1F] p-1 rounded-2xl">
                    {['1H', '24H', '7D'].map(range => (
                        <button key={range} className={`px-3 py-1.5 text-xs font-bold rounded-2xl transition-all ${range === '24H' ? 'bg-[#2C3440] text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}>
                            {range}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 w-full min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7F84F6" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#7F84F6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="time"
                            stroke="#555"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#6B7280' }}
                            dy={10}
                        />
                        <YAxis
                            stroke="#555"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            domain={['dataMin - 0.2', 'dataMax + 0.2']}
                            tickFormatter={(val) => `$${val}`}
                            tick={{ fill: '#6B7280' }}
                            dx={-10}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#191C1F',
                                borderColor: '#273140',
                                color: '#fff',
                                borderRadius: '12px',
                                boxShadow: '0 10px 30px -5px rgba(0,0,0,0.5)',
                                padding: '12px'
                            }}
                            itemStyle={{ color: '#7F84F6', fontWeight: 'bold' }}
                            cursor={{ stroke: '#273140', strokeWidth: 1 }}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke="#7F84F6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorPrice)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default MarketChart;
