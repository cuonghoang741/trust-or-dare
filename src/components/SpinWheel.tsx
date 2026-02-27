import React, { useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Animated,
    Easing,
} from 'react-native';
import Svg, { G, Path, Text as SvgText } from 'react-native-svg';
import { Colors, WHEEL_COLORS, FontSize, Shadow, Spacing } from '../constants/theme';
import { Player } from '../types';

const { width } = Dimensions.get('window');
const WHEEL_SIZE = width * 0.82;
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const CENTER = WHEEL_RADIUS;

interface SpinWheelProps {
    players: Player[];
    onSpinComplete: (selectedIndex: number) => void;
    isSpinning: boolean;
    onSpinStart: () => void;
    spinLabel: string;
    spinningLabel: string;
}

const SpinWheel: React.FC<SpinWheelProps> = ({
    players,
    onSpinComplete,
    isSpinning,
    onSpinStart,
    spinLabel,
    spinningLabel,
}) => {
    const spinValue = useRef(new Animated.Value(0)).current;
    const currentRotation = useRef(0);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Pulse animation for the spin button
    useEffect(() => {
        if (!isSpinning) {
            const pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.08,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            );
            pulse.start();
            return () => pulse.stop();
        }
    }, [isSpinning]);

    const spin = useCallback(() => {
        if (isSpinning) return;
        onSpinStart();

        const segmentAngle = 360 / players.length;
        const randomIndex = Math.floor(Math.random() * players.length);

        // Calculate target angle so that the pointer (at top) points to the selected segment
        // The pointer is at the top (0°/360°). Segments are drawn clockwise from 0°.
        // To land on segment i, the wheel needs to rotate so that segment i is at the top.
        const targetSegmentCenter = randomIndex * segmentAngle + segmentAngle / 2;
        const extraSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full rotations
        const targetRotation = currentRotation.current + extraSpins * 360 + (360 - targetSegmentCenter);

        spinValue.setValue(currentRotation.current);

        Animated.timing(spinValue, {
            toValue: targetRotation,
            duration: 4000 + Math.random() * 1000,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            useNativeDriver: true,
        }).start(() => {
            currentRotation.current = targetRotation % 360;
            onSpinComplete(randomIndex);
        });
    }, [isSpinning, players.length, onSpinStart, onSpinComplete]);

    const rotateInterpolation = spinValue.interpolate({
        inputRange: [0, 360],
        outputRange: ['0deg', '360deg'],
    });

    const renderWheelSegments = () => {
        const segmentAngle = 360 / players.length;
        const segments: React.ReactNode[] = [];

        players.forEach((player, index) => {
            const startAngle = index * segmentAngle;
            const endAngle = startAngle + segmentAngle;
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;
            const innerRadius = WHEEL_RADIUS * 0.22;

            const x1 = CENTER + (WHEEL_RADIUS - 4) * Math.sin(startRad);
            const y1 = CENTER - (WHEEL_RADIUS - 4) * Math.cos(startRad);
            const x2 = CENTER + (WHEEL_RADIUS - 4) * Math.sin(endRad);
            const y2 = CENTER - (WHEEL_RADIUS - 4) * Math.cos(endRad);
            const ix1 = CENTER + innerRadius * Math.sin(startRad);
            const iy1 = CENTER - innerRadius * Math.cos(startRad);
            const ix2 = CENTER + innerRadius * Math.sin(endRad);
            const iy2 = CENTER - innerRadius * Math.cos(endRad);

            const largeArcFlag = segmentAngle > 180 ? 1 : 0;

            const pathData = [
                `M ${ix1} ${iy1}`,
                `L ${x1} ${y1}`,
                `A ${WHEEL_RADIUS - 4} ${WHEEL_RADIUS - 4} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                `L ${ix2} ${iy2}`,
                `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix1} ${iy1}`,
                'Z',
            ].join(' ');

            const midAngle = startAngle + segmentAngle / 2;
            const midRad = (midAngle * Math.PI) / 180;
            const textRadius = WHEEL_RADIUS * 0.62;
            const textX = CENTER + textRadius * Math.sin(midRad);
            const textY = CENTER - textRadius * Math.cos(midRad);

            const emojiRadius = WHEEL_RADIUS * 0.82;
            const emojiX = CENTER + emojiRadius * Math.sin(midRad);
            const emojiY = CENTER - emojiRadius * Math.cos(midRad);

            const color = WHEEL_COLORS[index % WHEEL_COLORS.length];

            segments.push(
                <G key={`segment-${index}`}>
                    <Path d={pathData} fill={color} stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
                    <SvgText
                        x={emojiX}
                        y={emojiY}
                        fontSize={players.length > 6 ? 16 : 22}
                        textAnchor="middle"
                        alignmentBaseline="central"
                        transform={`rotate(${midAngle}, ${emojiX}, ${emojiY})`}
                    >
                        {player.avatar}
                    </SvgText>
                    <SvgText
                        x={textX}
                        y={textY}
                        fontSize={players.length > 8 ? 10 : players.length > 6 ? 11 : 13}
                        fontWeight="bold"
                        fill="white"
                        textAnchor="middle"
                        alignmentBaseline="central"
                        transform={`rotate(${midAngle}, ${textX}, ${textY})`}
                    >
                        {player.name.length > 8 ? player.name.slice(0, 7) + '..' : player.name}
                    </SvgText>
                </G>
            );
        });

        return segments;
    };

    return (
        <View style={styles.container}>
            {/* Pointer/Arrow at top */}
            <View style={styles.pointerContainer}>
                <View style={styles.pointer} />
                <View style={styles.pointerShadow} />
            </View>

            {/* Wheel */}
            <Animated.View
                style={[
                    styles.wheelContainer,
                    {
                        transform: [{ rotate: rotateInterpolation }],
                    },
                ]}
            >
                {/* Outer glow ring */}
                <View style={styles.outerRing}>
                    <View style={styles.outerRingInner}>
                        <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
                            {renderWheelSegments()}
                        </Svg>
                    </View>
                </View>
            </Animated.View>

            {/* Center button */}
            <TouchableOpacity
                onPress={spin}
                disabled={isSpinning}
                activeOpacity={0.8}
                style={styles.centerButtonWrapper}
            >
                <Animated.View
                    style={[
                        styles.centerButton,
                        {
                            transform: [{ scale: isSpinning ? 1 : pulseAnim }],
                        },
                        isSpinning ? styles.centerButtonSpinning : null,
                    ]}
                >
                    <Text style={styles.centerButtonEmoji}>🎰</Text>
                    <Text style={styles.centerButtonText}>
                        {isSpinning ? spinningLabel : spinLabel}
                    </Text>
                </Animated.View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        height: WHEEL_SIZE + 40,
        position: 'relative',
    },
    pointerContainer: {
        position: 'absolute',
        top: -2,
        zIndex: 10,
        alignItems: 'center',
    },
    pointer: {
        width: 0,
        height: 0,
        borderLeftWidth: 16,
        borderRightWidth: 16,
        borderTopWidth: 32,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: Colors.accent,
        zIndex: 10,
    },
    pointerShadow: {
        position: 'absolute',
        top: 3,
        width: 0,
        height: 0,
        borderLeftWidth: 16,
        borderRightWidth: 16,
        borderTopWidth: 32,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: 'rgba(0,0,0,0.3)',
        zIndex: 9,
    },
    wheelContainer: {
        width: WHEEL_SIZE + 16,
        height: WHEEL_SIZE + 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    outerRing: {
        width: WHEEL_SIZE + 12,
        height: WHEEL_SIZE + 12,
        borderRadius: (WHEEL_SIZE + 12) / 2,
        backgroundColor: Colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadow.large,
    },
    outerRingInner: {
        width: WHEEL_SIZE + 4,
        height: WHEEL_SIZE + 4,
        borderRadius: (WHEEL_SIZE + 4) / 2,
        backgroundColor: Colors.backgroundCard,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    centerButtonWrapper: {
        position: 'absolute',
        zIndex: 5,
    },
    centerButton: {
        width: WHEEL_SIZE * 0.22,
        height: WHEEL_SIZE * 0.22,
        borderRadius: WHEEL_SIZE * 0.11,
        backgroundColor: Colors.backgroundCard,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.accent,
        ...Shadow.glow(Colors.accent),
    },
    centerButtonSpinning: {
        borderColor: Colors.secondary,
        backgroundColor: Colors.surface,
    },
    centerButtonEmoji: {
        fontSize: 20,
    },
    centerButtonText: {
        color: Colors.textPrimary,
        fontSize: FontSize.xs,
        fontWeight: '700',
        marginTop: 2,
    },
});

export default SpinWheel;
