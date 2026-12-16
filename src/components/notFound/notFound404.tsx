import Galaxy from "../../ui/galaxy/galaxy";
import styles from "./notFound404.module.css";

export default function NotFoundContent() {
    return (
        <div className={styles.notFound404}>
            <Galaxy
                mouseRepulsion
                mouseInteraction
                density={0.5}
                glowIntensity={0.3}
                saturation={0}
                hueShift={40}
                twinkleIntensity={0.3}
                rotationSpeed={0.1}
                repulsionStrength={2}
                autoCenterRepulsion={0}
                starSpeed={0.5}
                speed={1}
                starColors={["#8800fa"]}
            />
            <div className={styles.notFoundMsg}>
                <div className={styles.starterMsg}>
                    <h1>404</h1>
                </div>

                <div className={styles.mainMsg}>
                    <h1>Parece que a página que você procura não existe</h1>
                </div>
            </div>
        </div>
    );
}
