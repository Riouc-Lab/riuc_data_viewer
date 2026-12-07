import GeoVisor from "../../../components/maps/GeoVisor";
import { bellavista } from "../../../utils/geovisores/bellavista";

export default function Saludbucal() {
    return <GeoVisor config={bellavista} />;
}
