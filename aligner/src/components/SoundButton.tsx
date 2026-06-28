import React from 'react';
import {TouchableOpacity, TouchableOpacityProps} from 'react-native';
import {playClick, playTransition} from '../sounds/sfx';

type Props = TouchableOpacityProps & {
  sound?: 'click' | 'transition' | 'none';
};

export default function SoundButton({onPress, sound = 'click', ...rest}: Props) {
  return (
    <TouchableOpacity
      {...rest}
      onPress={e => {
        if (sound === 'click') playClick();
        else if (sound === 'transition') playTransition();
        onPress?.(e);
      }}
    />
  );
}
