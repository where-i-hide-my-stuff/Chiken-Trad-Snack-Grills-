import { Link, useHeading } from '../router';
import { Rooster } from '../ui/Rooster';

export function NotFound() {
  const heading = useHeading('الصفحة مش موجودة');
  return (
    <div className="sign lost">
      <div className="wrap">
        <Rooster />
        <h1 {...heading}>هالصفحة طارت.</h1>
        <p>يمكن الرابط غلط، أو الصنف ما عاد عالمنيو.</p>
        <Link href="/menu" className="button">
          افتح المنيو
        </Link>
      </div>
    </div>
  );
}
