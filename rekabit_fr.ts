// =======================================================
// REKA:BIT (FR)
// Blocs pédagogiques – Moteurs, LED RGB, Capteurs Grove (actif à 0)
// Basé sur CytronTechnologies/pxt-rekabit v1.2.3
// =======================================================

//% color=#00A7A7 icon="\uf085" block="REKA:BIT (FR)"
namespace rekabitFR {

    // =======================
    // ENUMS
    // =======================

    /**
     * Sélection des moteurs.
     */
    export enum SelectionMoteur {
        //% block="moteur 1"
        Moteur1 = 0,
        //% block="moteur 2"
        Moteur2 = 1,
        //% block="moteurs 1 et 2"
        LesDeux = 2
    }

    /**
     * Sens de rotation.
     */
    export enum SensMoteur {
        //% block="avant"
        Avant = 0,
        //% block="arrière"
        Arriere = 1
    }

    /**
     * Choix de la LED RGB.
     */
    export enum LedRGB {
        //% block="LED gauche"
        Gauche = 0,
        //% block="LED droite"
        Droite = 1
    }

    /**
     * Broches réellement disponibles sur les ports Grove de la REKA:BIT.
     * (On limite volontairement la liste pour les élèves.)
     */
    export enum BrocheGrove {
        //% block="P0"
        P0 = DigitalPin.P0,
        //% block="P1"
        P1 = DigitalPin.P1,
        //% block="P2"
        P2 = DigitalPin.P2,

        //% block="P9"
        P9 = DigitalPin.P9,
        //% block="P12"
        P12 = DigitalPin.P12,

        //% block="P13"
        P13 = DigitalPin.P13,
        //% block="P14"
        P14 = DigitalPin.P14,

        //% block="P15"
        P15 = DigitalPin.P15,
        //% block="P16"
        P16 = DigitalPin.P16
    }

    // =======================
    // MOTEURS
    // =======================

    /**
     * Faire tourner un ou deux moteurs.
     */
    //% blockId="rekabitfr_moteur_tourner"
    //% block="faire tourner %moteurs|en %sens|à %vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=60
    //% group="Moteurs" weight=100
    export function moteurTourner(
        moteurs: SelectionMoteur,
        sens: SensMoteur,
        vitesse: number
    ): void {
        const direction =
            (sens === SensMoteur.Avant)
                ? MotorDirection.Forward
                : MotorDirection.Backward

        const v = Math.max(0, Math.min(100, vitesse))
        const pwm = Math.round(v * 255 / 100)

        if (moteurs === SelectionMoteur.Moteur1 || moteurs === SelectionMoteur.LesDeux) {
            rekabit.runMotor(MotorChannel.M1, direction, pwm)
        }
        if (moteurs === SelectionMoteur.Moteur2 || moteurs === SelectionMoteur.LesDeux) {
            rekabit.runMotor(MotorChannel.M2, direction, pwm)
        }
    }

    /**
     * Freiner un ou deux moteurs.
     */
    //% blockId="rekabitfr_moteur_freiner"
    //% block="freiner %moteurs"
    //% group="Moteurs" weight=90
    export function moteurFreiner(moteurs: SelectionMoteur): void {
        if (moteurs === SelectionMoteur.Moteur1 || moteurs === SelectionMoteur.LesDeux) {
            rekabit.brakeMotor(MotorChannel.M1)
        }
        if (moteurs === SelectionMoteur.Moteur2 || moteurs === SelectionMoteur.LesDeux) {
            rekabit.brakeMotor(MotorChannel.M2)
        }
    }

    // =======================
    // LED RGB (2 LED intégrées)
    // =======================

    /**
     * Mettre toutes les LED RGB à une couleur.
     */
    //% blockId="rekabitfr_led_tout"
    //% block="mettre toutes les LED en %couleur"
    //% couleur.shadow="colorNumberPicker"
    //% group="LED" weight=80
    export function ledTout(couleur: number): void {
        rekabit.setAllRgbPixelsColor(couleur)
    }

    /**
     * Mettre une LED RGB à une couleur.
     */
    //% blockId="rekabitfr_led_unique"
    //% block="mettre %led|en %couleur"
    //% couleur.shadow="colorNumberPicker"
    //% group="LED" weight=70
    export function ledUnique(led: LedRGB, couleur: number): void {
        rekabit.setRgbPixelColor(led, couleur)
    }

    /**
     * Régler la luminosité des LED RGB (en %).
     */
    //% blockId="rekabitfr_led_luminosite"
    //% block="luminosité LED %luminosite \\%"
    //% luminosite.min=0 luminosite.max=100 luminosite.defl=50
    //% group="LED" weight=60
    export function ledLuminosite(luminosite: number): void {
        const pct = Math.max(0, Math.min(100, luminosite))
        rekabit.setRgbBrightness(Math.round(pct * 255 / 100))
    }

    /**
     * Éteindre toutes les LED RGB.
     */
    //% blockId="rekabitfr_led_eteindre"
    //% block="éteindre toutes les LED"
    //% group="LED" weight=50
    export function ledEteindre(): void {
        rekabit.clearAllRgbPixels()
    }

    // =======================
    // CAPTEURS GROVE (actif à 0)
    // =======================

    // Mémo des états précédents (indexé par numéro de broche)
    let _etatCapteur: number[] = []

    function _idx(pin: BrocheGrove): number {
        return pin as any as number
    }

    function _asDigital(pin: BrocheGrove): DigitalPin {
        return pin as any as DigitalPin
    }

    function _initCapteur(pin: BrocheGrove): void {
        // Capteur actif à 0 -> PullUp conseillé (repos = 1, détection = 0)
        const dp = _asDigital(pin)
        pins.setPull(dp, PinPullMode.PullUp)

        const i = _idx(pin)
        if (_etatCapteur[i] === undefined) {
            _etatCapteur[i] = pins.digitalReadPin(dp)
        }
    }

    /**
     * Déclenche quand le capteur détecte (signal = 0).
     */
    //% blockId="rekabitfr_on_detecte"
    //% block="lorsque le capteur sur %pin détecte"
    //% group="Capteurs" weight=40
    export function lorsqueDetecte(pin: BrocheGrove, action: () => void): void {
        _initCapteur(pin)
        const dp = _asDigital(pin)
        const i = _idx(pin)

        control.inBackground(function () {
            while (true) {
                const etat = pins.digitalReadPin(dp)
                // Détection = 0, déclenche seulement sur transition (1 -> 0)
                if (etat === 0 && _etatCapteur[i] !== 0) {
                    _etatCapteur[i] = etat
                    action()
                } else if (etat !== _etatCapteur[i]) {
                    _etatCapteur[i] = etat
                }
                basic.pause(20)
            }
        })
    }

    /**
     * Déclenche quand le capteur ne détecte plus (signal = 1).
     */
    //% blockId="rekabitfr_on_ne_detecte_plus"
    //% block="lorsque le capteur sur %pin ne détecte plus"
    //% group="Capteurs" weight=30
    export function lorsqueNeDetectePlus(pin: BrocheGrove, action: () => void): void {
        _initCapteur(pin)
        const dp = _asDigital(pin)
        const i = _idx(pin)

        control.inBackground(function () {
            while (true) {
                const etat = pins.digitalReadPin(dp)
                // Ne détecte plus = 1, déclenche seulement sur transition (0 -> 1)
                if (etat === 1 && _etatCapteur[i] !== 1) {
                    _etatCapteur[i] = etat
                    action()
                } else if (etat !== _etatCapteur[i]) {
                    _etatCapteur[i] = etat
                }
                basic.pause(20)
            }
        })
    }

    /**
     * Lire l'état du capteur (vrai si détecte).
     */
    //% blockId="rekabitfr_capteur_detecte"
    //% block="capteur sur %pin détecte ?"
    //% group="Capteurs" weight=20
    export function capteurDetecte(pin: BrocheGrove): boolean {
        _initCapteur(pin)
        return pins.digitalReadPin(_asDigital(pin)) === 0
    }
}
