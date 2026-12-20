import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Mascot, type MascotPose } from '@/core/components/Mascot';

type Props = {
  pose?: MascotPose;
  replayKey?: string | number;
};

export function AuthHero({ pose = 'wave', replayKey }: Props) {
  const { t } = useTranslation();

  return (
    <View className="relative pt-3 pb-1">
      {/* Halo editorial como el fondo del hero de la web; en oscuro lo pone AuthBackdrop. */}
      <View
        className="absolute -right-20 -top-16 h-60 w-60 rounded-full bg-brand-100/80 dark:opacity-0"
        pointerEvents="none"
      />
      <View
        className="absolute -right-4 -top-4 h-32 w-32 rounded-full bg-brand-200/40 dark:opacity-0"
        pointerEvents="none"
      />

      <View className="flex-row items-center gap-2.5">
        <View className="h-1.5 w-1.5 rounded-full bg-brand-600" />
        <Text className="text-[11px] font-bold uppercase tracking-[2.5px] text-brand-700 dark:text-brand-300">
          {t('auth.hero.brand')}
        </Text>
      </View>

      <View className="mt-5 flex-row items-start justify-between gap-2">
        <Text className="flex-1 pr-1 text-[36px] font-black leading-[42px] tracking-[-1.2px] text-ink dark:text-dark-ink">
          {t('auth.hero.title')}
        </Text>
        <View className="-mr-2 -mt-1">
          <Mascot pose={pose} replayKey={replayKey} size={86} />
        </View>
      </View>

      <Text className="mt-3 max-w-[96%] text-[15px] font-normal leading-[23px] text-muted dark:text-dark-muted">
        {t('auth.hero.subtitle')}
      </Text>
    </View>
  );
}
