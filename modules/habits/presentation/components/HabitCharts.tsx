import { Dimensions, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { memo, useMemo } from 'react';

import { Card } from '@/core/components/Card';
import { useIsDarkMode } from '@/core/theme/useThemeSync';

const screenWidth = Dimensions.get('window').width;

// Componente memoizado para evitar re-renderizados innecesarios del gráfico de progreso
const ProgressBarChart = memo(({ habits, chartConfig }: { habits: any[]; chartConfig: any }) => {
  const habitLabels = habits.map((h, i) => `H${i + 1}`);
  const habitProgress = habits.map((h) => Math.round((h.currentCount / h.targetCount) * 100));
  const averageProgress =
    habitProgress.length > 0
      ? Math.round(habitProgress.reduce((acc, val) => acc + val, 0) / habitProgress.length)
      : 0;

  return (
    <View className="flex-1 gap-3 p-5 rounded-4xl border border-border dark:border-dark-border shadow-sm">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15 border border-brand-100 dark:border-brand-500/30">
            <Ionicons name="bar-chart-outline" size={18} color="#2563eb" />
          </View>
          <Text className="text-base font-bold text-ink dark:text-dark-ink">
            Progreso de hoy
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5 px-2 py-1 rounded-xl bg-surface-soft dark:bg-dark-surface border border-border dark:border-dark-border">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-muted dark:text-dark-muted">
            Promedio
          </Text>
          <Text className="text-sm font-extrabold text-brand-600 dark:text-brand-400">
            {averageProgress}%
          </Text>
        </View>
      </View>

      <BarChart
        data={{
          labels: habitLabels,
          datasets: [
            {
              data: habitProgress.length > 0 ? habitProgress : [0],
            },
          ],
        }}
        width={screenWidth * 0.62}
        height={200}
        chartConfig={chartConfig}
        withInnerLines={true}
        showValuesOnTopOfBars
        fromZero
        yAxisLabel=""
        yAxisSuffix="%"
        style={{
          borderRadius: 20,
          paddingTop: 12,
          paddingRight: 12,
          marginLeft: -12,
        }}
      />
    </View>
  );
});

ProgressBarChart.displayName = 'ProgressBarChart';

// Componente memoizado para evitar re-renderizados innecesarios del gráfico semanal
const WeeklyLineChart = memo(({ chartConfig }: { chartConfig: any }) => {
  const weekLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  // Datos simulados de consistencia semanal (misma lógica que antes)
  const weeklyData = [60, 75, 80, 65, 90, 85, 70];

  const currentDayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const todayValue = weeklyData[currentDayIndex] || 0;

  return (
    <View className="flex-1 gap-3 p-5 rounded-4xl border border-border dark:border-dark-border shadow-sm">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15 border border-brand-100 dark:border-brand-500/30">
            <Ionicons name="trending-up-outline" size={18} color="#2563eb" />
          </View>
          <Text className="text-base font-bold text-ink dark:text-dark-ink">
            Consistencia semanal
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5 px-2 py-1 rounded-xl bg-surface-soft dark:bg-dark-surface border border-border dark:border-dark-border">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-muted dark:text-dark-muted">
            Hoy
          </Text>
          <Text className="text-sm font-extrabold text-brand-600 dark:text-brand-400">
            {todayValue}%
          </Text>
        </View>
      </View>

      <LineChart
        data={{
          labels: weekLabels,
          datasets: [
            {
              data: weeklyData,
            },
          ],
        }}
        width={screenWidth * 0.68}
        height={200}
        chartConfig={chartConfig}
        withDots={true}
        withInnerLines={true}
        withOuterLines={false}
        bezier
        yAxisSuffix="%"
        style={{
          borderRadius: 20,
          paddingTop: 12,
          paddingRight: 15,
          marginLeft: -12,
        }}
      />
    </View>
  );
});

WeeklyLineChart.displayName = 'WeeklyLineChart';

export function HabitCharts({ habits }: { habits: Array<{ title: string; currentCount: number; targetCount: number }> }) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();

  if (habits.length === 0) {
    return null;
  }

  const chartConfig = useMemo(
    () => ({
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
      backgroundGradientFrom: isDark ? '#0f172a' : '#ffffff',
      backgroundGradientTo: isDark ? '#0f172a' : '#ffffff',
      decimalPlaces: 0,
      color: (opacity = 1) =>
        isDark ? `rgba(96, 165, 250, ${opacity})` : `rgba(37, 99, 235, ${opacity})`,
      labelColor: (opacity = 1) =>
        isDark ? `rgba(148, 163, 184, ${opacity})` : `rgba(92, 108, 134, ${opacity})`,
      style: {
        borderRadius: 20,
      },
      propsForBackgroundLines: {
        strokeDasharray: '4 4',
        stroke: isDark ? '#1e293b' : '#f1f5f9',
        strokeWidth: 1,
      },
    }),
    [isDark]
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4 px-2">
      <View className="flex-row gap-4" style={{ width: screenWidth * 1.55 }}>
        <ProgressBarChart habits={habits} chartConfig={chartConfig} />
        <WeeklyLineChart chartConfig={chartConfig} />
      </View>
    </ScrollView>
  );
}
