import GeoVisor from "../../../components/maps/GeoVisor";
import { canar } from "../../../utils/geovisores/canar";

export default function Canar() {
    return <GeoVisor config={canar} />;
}
