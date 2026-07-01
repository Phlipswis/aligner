import React from 'react';
import {View, Text, StyleSheet, Modal} from 'react-native';
import {Trophy} from 'lucide-react-native';
import {C, F} from '../theme';
import SoundButton from './SoundButton';
import {useT} from '../i18n/LanguageContext';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function CongratulationsDialog({visible, onClose}: Props) {
  const t = useT('congrats');

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconRing}>
            <Trophy color={C.teal} size={22} strokeWidth={1.4} />
          </View>
          <Text style={styles.eyebrow}>{t.eyebrow}</Text>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
            {t.title}
          </Text>
          <Text style={styles.body}>{t.body}</Text>
          <SoundButton style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>{t.close}</Text>
          </SoundButton>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(40, 37, 30, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    backgroundColor: C.creamSurface,
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 20},
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 16,
  },
  iconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.3,
    borderColor: 'rgba(110, 142, 137, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 3,
    color: C.inkMuted,
    marginBottom: 8,
  },
  title: {
    fontFamily: F.serif,
    fontSize: 19,
    letterSpacing: 2.5,
    paddingLeft: 2.5,
    color: C.ink,
    marginBottom: 14,
  },
  body: {
    fontSize: 13,
    lineHeight: 21,
    color: C.inkSoft,
    textAlign: 'center',
    marginBottom: 28,
  },
  closeBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 999,
    backgroundColor: C.teal,
    alignItems: 'center',
    shadowColor: C.teal,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 6,
  },
  closeBtnText: {
    fontFamily: F.serif,
    fontSize: 13,
    letterSpacing: 3.5,
    color: C.white,
  },
});
