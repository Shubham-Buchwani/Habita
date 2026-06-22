import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, borderRadius, typography, layout } from '@societyos/ui-tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'whatsapp';

export interface ButtonProps extends TouchableOpacityProps {
  label: string;
  variant?: ButtonVariant;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  labelStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  variant = 'primary',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  style,
  labelStyle,
  ...props
}) => {
  const isActuallyDisabled = disabled || isLoading;

  const getContainerStyle = (): ViewStyle => {
    if (isActuallyDisabled && variant !== 'ghost') {
      return styles.disabledContainer;
    }
    switch (variant) {
      case 'primary':
        return styles.primaryContainer;
      case 'secondary':
        return styles.secondaryContainer;
      case 'danger':
        return styles.dangerContainer;
      case 'ghost':
        return styles.ghostContainer;
      case 'whatsapp':
        return styles.whatsappContainer;
      default:
        return styles.primaryContainer;
    }
  };

  const getTextStyle = (): TextStyle => {
    if (isActuallyDisabled && variant !== 'ghost') {
      return styles.disabledText;
    }
    switch (variant) {
      case 'primary':
        return styles.primaryText;
      case 'secondary':
        return styles.secondaryText;
      case 'danger':
        return styles.dangerText;
      case 'ghost':
        return styles.ghostText;
      case 'whatsapp':
        return styles.whatsappText;
      default:
        return styles.primaryText;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={isActuallyDisabled}
      style={[styles.baseContainer, getContainerStyle(), style, { overflow: 'hidden' }]}
      {...props}
    >
      {variant === 'primary' && !isActuallyDisabled && (
        <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
          <Svg style={{ position: 'absolute', bottom: -5, right: -10 }} width={60} height={60} viewBox="0 0 50 50">
            <Path d="M 50 50 Q 20 40 10 10 Q 40 20 50 50 Z" fill={colors.green[600]} opacity={0.5} />
            <Path d="M 50 50 Q 10 30 0 0 Q 30 10 50 50 Z" fill={colors.green[600]} opacity={0.3} />
          </Svg>
          <Svg style={{ position: 'absolute', top: -10, left: -10 }} width={40} height={40} viewBox="0 0 50 50">
            <Path d="M 0 0 Q 30 10 40 40 Q 10 30 0 0 Z" fill={colors.green[600]} opacity={0.4} />
          </Svg>
        </View>
      )}
      {isLoading ? (
        <ActivityIndicator
          color={
            variant === 'primary' || variant === 'danger' || variant === 'whatsapp'
              ? colors.white
              : colors.green[700]
          }
        />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.baseText, getTextStyle(), labelStyle]}>{label}</Text>
          {rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseContainer: {
    height: layout.buttonHeight,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  baseText: {
    ...typography.button,
  },
  primaryContainer: {
    backgroundColor: colors.green[700],
  },
  primaryText: {
    color: colors.white,
  },
  secondaryContainer: {
    backgroundColor: colors.green[100],
  },
  secondaryText: {
    color: colors.green[700],
  },
  dangerContainer: {
    backgroundColor: colors.error.main,
  },
  dangerText: {
    color: colors.white,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: colors.green[700],
  },
  whatsappContainer: {
    backgroundColor: '#25D366', // Official WhatsApp green
  },
  whatsappText: {
    color: colors.white,
  },
  disabledContainer: {
    backgroundColor: colors.gray[200],
  },
  disabledText: {
    color: colors.gray[400],
  },
});
