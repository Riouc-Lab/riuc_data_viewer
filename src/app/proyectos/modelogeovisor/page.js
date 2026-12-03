import GeoVisor from "../../../components/maps/GeoVisor";
import { poblacion } from "../../../utils/geovisores/poblacion";

export default function Modelogeovisor() {
    return <GeoVisor config={poblacion} />;
}
