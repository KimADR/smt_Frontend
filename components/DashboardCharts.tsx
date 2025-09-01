'use client';

import { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { mouvementsApi } from '@/services/api';
import { MouvementTresorerie } from '@/types';
import { formatCurrency } from '@/utils';

interface DashboardChartsProps {
  mouvements: MouvementTresorerie[];
}

const COLORS = ['#10B981', '#EF4444', '#3B82F6', '#F59E0B'];

export default function DashboardCharts({ mouvements }: DashboardChartsProps) {
  const [chartData, setChartData] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);

  useEffect(() => {
    if (mouvements.length > 0) {
      prepareChartData();
    }
  }, [mouvements]);

  const prepareChartData = () => {
    // Grouper par mois pour le graphique linéaire
    const monthlyData = mouvements.reduce((acc: any, mouvement) => {
      const date = new Date(mouvement.dateMouvement);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = { month: monthKey, recettes: 0, depenses: 0 };
      }
      
      if (mouvement.type === 'RECETTE') {
        acc[monthKey].recettes += mouvement.montant;
      } else {
        acc[monthKey].depenses += mouvement.montant;
      }
      
      return acc;
    }, {});

    const chartDataArray = Object.values(monthlyData).sort((a: any, b: any) => 
      a.month.localeCompare(b.month)
    );

    setChartData(chartDataArray);

    // Données pour le graphique circulaire
    const totalRecettes = mouvements
      .filter(m => m.type === 'RECETTE')
      .reduce((sum, m) => sum + m.montant, 0);
    
    const totalDepenses = mouvements
      .filter(m => m.type === 'DEPENSE')
      .reduce((sum, m) => sum + m.montant, 0);

    setPieData([
      { name: 'Recettes', value: totalRecettes },
      { name: 'Dépenses', value: totalDepenses }
    ]);
  };

  const formatTooltip = (value: number, name: string) => {
    return [formatCurrency(value), name];
  };

  if (mouvements.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Aucune donnée disponible pour les graphiques</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Graphique linéaire - Évolution mensuelle */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Évolution Mensuelle des Mouvements
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="month" 
              tickFormatter={(value) => {
                const [year, month] = value.split('-');
                return `${month}/${year.slice(2)}`;
              }}
            />
            <YAxis 
              tickFormatter={(value) => formatCurrency(value).replace('MGA', '')}
            />
            <Tooltip formatter={formatTooltip} />
            <Line 
              type="monotone" 
              dataKey="recettes" 
              stroke="#10B981" 
              strokeWidth={2}
              name="Recettes"
            />
            <Line 
              type="monotone" 
              dataKey="depenses" 
              stroke="#EF4444" 
              strokeWidth={2}
              name="Dépenses"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Graphique circulaire - Répartition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Répartition Recettes/Dépenses
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={formatTooltip} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Graphique en barres - Top 5 entreprises */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Mouvements par Entreprise
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.slice(-5)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month"
                tickFormatter={(value) => {
                  const [year, month] = value.split('-');
                  return `${month}/${year.slice(2)}`;
                }}
              />
              <YAxis 
                tickFormatter={(value) => formatCurrency(value).replace('MGA', '')}
              />
              <Tooltip formatter={formatTooltip} />
              <Bar dataKey="recettes" fill="#10B981" name="Recettes" />
              <Bar dataKey="depenses" fill="#EF4444" name="Dépenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
