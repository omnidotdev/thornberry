/** What one person is doing; products may pass their own strings too */
type PresenceState = "viewing" | "typing" | (string & {});
/** Someone else in the shared space, as presence shows them */
interface PresencePerson {
    id: string;
    name?: string | null;
    /** Handle without the leading `@` */
    handle?: string | null;
    avatarUrl?: string | null;
    state?: PresenceState;
    /** Short label of where they are, e.g. "Home page"; optional */
    activity?: string | null;
}
/** What a product's transport delivers for one person */
interface PresenceEvent {
    userId: string;
    name?: string | null;
    handle?: string | null;
    avatarUrl?: string | null;
    state: "viewing" | "typing" | "left" | (string & {});
    activity?: string | null;
}
/** What `announce` sends to tell others what this user is doing */
interface PresenceUpdate {
    state: "viewing" | "typing" | "left";
    activity?: string | null;
}
interface UsePresenceOptions {
    /** The signed-in user's id: their own events are ignored */
    selfId: string | undefined;
    /**
     * Start listening; return a function that stops. Null/undefined disables
     * presence. Memoize it: a new function resubscribes and resets the people
     * list, which is what a new room needs
     */
    subscribe?: ((onEvent: (event: PresenceEvent) => void) => () => void) | null;
    /** Tell others what this user is doing. Failures are swallowed */
    announce?: ((update: PresenceUpdate) => Promise<void> | void) | null;
    /** Current activity label for this user (re-announced when it changes) */
    activity?: string | null;
    /** How often to re-announce while the page is visible, default 15 seconds */
    heartbeatMs?: number;
    /** A person with no event for this long is dropped, default 40 seconds */
    expireMs?: number;
    /** How long typing lasts after the last keystroke, default 5 seconds */
    typingMs?: number;
}
interface UsePresenceResult {
    /** Others here now, in the order they arrived */
    people: PresencePerson[];
    /** Others typing now, in the order they started */
    typing: PresencePerson[];
    /** Call on each keystroke in a shared composer; throttled */
    setTyping: () => void;
    /** Call when the user sends or clears what they typed */
    stopTyping: () => void;
}
/**
 * Live presence for one shared space: who else is here, who is typing, and
 * this user's own announcements. The product supplies the transport through
 * `subscribe` and `announce`; the hook keeps the list, heartbeats while the
 * page is visible, says goodbye on leave, and drops people who go silent.
 * Safe to render on the server: it touches the page only in effects
 */
declare const usePresence: ({ selfId, subscribe, announce, activity, heartbeatMs, expireMs, typingMs, }: UsePresenceOptions) => UsePresenceResult;
interface PresenceAvatarsProps {
    /** Who to show, usually `people` from `usePresence` */
    people: PresencePerson[];
    /** Avatars shown before the rest collapse into a "+N" chip, default 4 */
    max?: number;
    size?: "xs" | "sm";
    className?: string;
}
/**
 * Overlapping avatars of the people here, each with a tooltip naming them and
 * what they are doing, and a "+N" chip past `max`. Renders nothing when no one
 * else is here
 */
declare const PresenceAvatars: ({ people, max, size, className, }: PresenceAvatarsProps) => import("react/jsx-runtime").JSX.Element | null;
interface TypingIndicatorProps {
    /** Who is typing, usually `typing` from `usePresence` */
    people: PresencePerson[];
    className?: string;
}
/** A polite live line such as "Audrey is typing…"; nothing when no one is */
declare const TypingIndicator: ({ people, className }: TypingIndicatorProps) => import("react/jsx-runtime").JSX.Element | null;
export { PresenceAvatars, type PresenceAvatarsProps, type PresenceEvent, type PresencePerson, type PresenceState, type PresenceUpdate, TypingIndicator, type TypingIndicatorProps, type UsePresenceOptions, type UsePresenceResult, usePresence, };
