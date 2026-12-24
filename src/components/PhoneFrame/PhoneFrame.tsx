import styles from "./PhoneFrame.module.scss";

type PhoneFrameProps = {
  // The page to show on the phone.
  url: string;
  // Says what is on the phone, for people who cannot see it.
  description: string;
};

// Shows a real page of this site on a drawing of a phone. An iframe is a page
// inside a page, so what is in it thinks that it is on a phone too.
//
// "inert" makes it only a picture. Nothing in it can be pressed or focused, and
// screen readers get the description instead.
export function PhoneFrame({ url, description }: PhoneFrameProps) {
  return (
    <div className={styles.space}>
      <p className={styles.description}>{description}</p>
      <div aria-hidden="true" className={styles.phone}>
        <div className={styles.screen}>
          <iframe src={url} title="The customer's phone" inert className={styles.page} />
          <span className={styles.clock}>9:41</span>
          <span className={styles.camera} />
          <span className={styles.homeBar} />
        </div>
      </div>
    </div>
  );
}
