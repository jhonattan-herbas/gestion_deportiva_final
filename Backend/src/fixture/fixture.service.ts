import { Injectable } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { PrismaService } from "../prisma/prisma.service";
import { CreateFixtureDto } from "./dto/create-fixture.dto";
import { UpdateFixtureDto } from "./dto/update-fixture.dto";

@ApiTags("Fixtures")
@Injectable()
export class FixtureService {
  constructor(private prisma: PrismaService) {}

  @ApiOperation({ summary: "Crear un nuevo partido" })
  async create(createFixtureDto: CreateFixtureDto) {
    const date = createFixtureDto.fecha_hora
      ? new Date(createFixtureDto.fecha_hora)
      : new Date();
    const endTime = new Date(date.getTime() + 60 * 60 * 1000);

    const partido = await this.prisma.partidos.create({
      data: {
        id_torneo: createFixtureDto.torneo_id,
        id_equipo_local: createFixtureDto.equipo_local_id,
        id_equipo_visitante: createFixtureDto.equipo_visitante_id,
        fase_torneo: `Ronda ${createFixtureDto.ronda}`,
        fecha: date,
        hora_inicio: date,
        hora_fin: endTime,
        goles_local: createFixtureDto.resultado_local || 0,
        goles_visitante: createFixtureDto.resultado_visitante || 0,
        estado: "Programado",
      },
      include: this.includeRelations(),
    });

    return this.toLegacyFixture(partido);
  }

  @ApiOperation({ summary: "Obtener todos los partidos" })
  async findAll() {
    const partidos = await this.prisma.partidos.findMany({
      include: this.includeRelations(),
      orderBy: { id_partido: "asc" },
    });
    return partidos.map((partido) => this.toLegacyFixture(partido));
  }

  @ApiOperation({ summary: "Obtener un partido por ID" })
  async findOne(id: number) {
    const partido = await this.prisma.partidos.findUnique({
      where: { id_partido: id },
      include: this.includeRelations(),
    });
    return partido ? this.toLegacyFixture(partido) : null;
  }

  @ApiOperation({ summary: "Obtener partidos de un torneo" })
  async findByTorneo(torneoId: number) {
    const partidos = await this.prisma.partidos.findMany({
      where: { id_torneo: torneoId },
      include: this.includeRelations(),
      orderBy: [{ fase_torneo: "asc" }, { id_partido: "asc" }],
    });
    return partidos.map((partido) => this.toLegacyFixture(partido));
  }

  @ApiOperation({ summary: "Actualizar un partido" })
  async update(id: number, updateFixtureDto: UpdateFixtureDto) {
    const date = updateFixtureDto.fecha_hora
      ? new Date(updateFixtureDto.fecha_hora)
      : undefined;

    const partido = await this.prisma.partidos.update({
      where: { id_partido: id },
      data: {
        ...(updateFixtureDto.torneo_id
          ? { id_torneo: updateFixtureDto.torneo_id }
          : {}),
        ...(updateFixtureDto.equipo_local_id
          ? { id_equipo_local: updateFixtureDto.equipo_local_id }
          : {}),
        ...(updateFixtureDto.equipo_visitante_id
          ? { id_equipo_visitante: updateFixtureDto.equipo_visitante_id }
          : {}),
        ...(updateFixtureDto.ronda
          ? { fase_torneo: `Ronda ${updateFixtureDto.ronda}` }
          : {}),
        ...(date
          ? {
              fecha: date,
              hora_inicio: date,
              hora_fin: new Date(date.getTime() + 60 * 60 * 1000),
            }
          : {}),
        ...(updateFixtureDto.resultado_local !== undefined
          ? { goles_local: updateFixtureDto.resultado_local }
          : {}),
        ...(updateFixtureDto.resultado_visitante !== undefined
          ? { goles_visitante: updateFixtureDto.resultado_visitante }
          : {}),
      },
      include: this.includeRelations(),
    });

    return this.toLegacyFixture(partido);
  }

  @ApiOperation({ summary: "Eliminar un partido" })
  async remove(id: number): Promise<void> {
    await this.prisma.estadisticas_partido_jugador.deleteMany({
      where: { id_partido: id },
    });
    await this.prisma.partidos.delete({ where: { id_partido: id } });
  }

  private includeRelations() {
    return {
      equipos_partidos_id_equipo_localToequipos: true,
      equipos_partidos_id_equipo_visitanteToequipos: true,
      espacios: true,
    };
  }

  private toLegacyFixture(partido: any) {
    return {
      id: partido.id_partido,
      torneo_id: partido.id_torneo,
      ronda: this.parseRonda(partido.fase_torneo),
      equipo_local_id: partido.id_equipo_local,
      equipo_visitante_id: partido.id_equipo_visitante,
      fecha_hora: this.combineDateAndTime(partido.fecha, partido.hora_inicio),
      estadio: partido.espacios?.nombre_espacio,
      resultado_local: partido.goles_local,
      resultado_visitante: partido.goles_visitante,
      next_match_id: undefined,
      estado: partido.estado,
      equipoLocal: partido.equipos_partidos_id_equipo_localToequipos
        ? {
            id: partido.equipos_partidos_id_equipo_localToequipos.id_equipo,
            nombre_equipo:
              partido.equipos_partidos_id_equipo_localToequipos.nombre_equipo,
          }
        : undefined,
      equipoVisitante: partido.equipos_partidos_id_equipo_visitanteToequipos
        ? {
            id: partido.equipos_partidos_id_equipo_visitanteToequipos.id_equipo,
            nombre_equipo:
              partido.equipos_partidos_id_equipo_visitanteToequipos.nombre_equipo,
          }
        : undefined,
    };
  }

  private parseRonda(fase?: string): number {
    const match = String(fase || "").match(/\d+/);
    return match ? Number(match[0]) : 1;
  }

  private combineDateAndTime(date?: Date, time?: Date) {
    if (!date) {
      return undefined;
    }

    const combined = new Date(date);
    if (time) {
      const timeDate = new Date(time);
      combined.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);
    }
    return combined;
  }
}
