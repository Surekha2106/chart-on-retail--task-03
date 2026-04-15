export const retailData = [
  { id: 1, date: '2023-01-15', category: 'Electronics', region: 'North', sales: 1200, profit: 300, customer: 'Alice Smith' },
  { id: 2, date: '2023-01-18', category: 'Furniture', region: 'East', sales: 850, profit: -50, customer: 'Bob Johnson' },
  { id: 3, date: '2023-02-05', category: 'Clothing', region: 'West', sales: 450, profit: 120, customer: 'Charlie Brown' },
  { id: 4, date: '2023-02-22', category: 'Electronics', region: 'South', sales: 2100, profit: 500, customer: 'Diana Prince' },
  { id: 5, date: '2023-03-10', category: 'Office Supplies', region: 'North', sales: 300, profit: 80, customer: 'Evan Wright' },
  { id: 6, date: '2023-03-15', category: 'Furniture', region: 'West', sales: 1500, profit: 200, customer: 'Fiona Gallagher' },
  { id: 7, date: '2023-04-02', category: 'Technology', region: 'East', sales: 3200, profit: 800, customer: 'George Miller' },
  { id: 8, date: '2023-04-18', category: 'Clothing', region: 'South', sales: 620, profit: 150, customer: 'Hannah Baker' },
  { id: 9, date: '2023-05-05', category: 'Electronics', region: 'West', sales: 1800, profit: 400, customer: 'Ian Somerhalder' },
  { id: 10, date: '2023-05-20', category: 'Furniture', region: 'North', sales: 900, profit: -20, customer: 'Jane Doe' },
  { id: 11, date: '2023-06-11', category: 'Office Supplies', region: 'East', sales: 150, profit: 40, customer: 'Kevin Hart' },
  { id: 12, date: '2023-06-25', category: 'Technology', region: 'South', sales: 4500, profit: 1200, customer: 'Laura Palmer' },
  { id: 13, date: '2023-07-08', category: 'Electronics', region: 'North', sales: 1100, profit: 250, customer: 'Mike Wheeler' },
  { id: 14, date: '2023-07-22', category: 'Clothing', region: 'West', sales: 540, profit: 100, customer: 'Nina Dobrev' },
  { id: 15, date: '2023-08-05', category: 'Furniture', region: 'East', sales: 1300, profit: 150, customer: 'Oscar Isaac' },
  { id: 16, date: '2023-08-19', category: 'Technology', region: 'West', sales: 2800, profit: 700, customer: 'Paul Wesley' },
  { id: 17, date: '2023-09-02', category: 'Office Supplies', region: 'South', sales: 400, profit: 110, customer: 'Quinn Fabray' },
  { id: 18, date: '2023-09-15', category: 'Electronics', region: 'East', sales: 1600, profit: 350, customer: 'Rachel Berry' },
  { id: 19, date: '2023-10-01', category: 'Clothing', region: 'North', sales: 720, profit: 180, customer: 'Sam Evans' },
  { id: 20, date: '2023-10-20', category: 'Technology', region: 'South', sales: 3800, profit: 950, customer: 'Tina Cohen' },
  { id: 21, date: '2023-11-05', category: 'Furniture', region: 'West', sales: 1100, profit: 50, customer: 'Ulysses Klaw' },
  { id: 22, date: '2023-11-18', category: 'Electronics', region: 'North', sales: 2400, profit: 600, customer: 'Vision' },
  { id: 23, date: '2023-12-02', category: 'Technology', region: 'East', sales: 5200, profit: 1500, customer: 'Wanda Maximoff' },
  { id: 24, date: '2023-12-15', category: 'Clothing', region: 'South', sales: 850, profit: 220, customer: 'Xavier Charles' },
  { id: 25, date: '2023-12-28', category: 'Office Supplies', region: 'West', sales: 300, profit: 90, customer: 'Yolanda Adams' }
];

export const getMetrics = (data) => {
  const totalSales = data.reduce((acc, curr) => acc + curr.sales, 0);
  const totalProfit = data.reduce((acc, curr) => acc + curr.profit, 0);
  const totalOrders = data.length;
  const avgSales = totalOrders > 0 ? totalSales / totalOrders : 0;

  return {
    totalSales,
    totalProfit,
    totalOrders,
    avgSales
  };
};
