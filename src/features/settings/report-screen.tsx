// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { View } from 'react-native';

import { fileNamePart } from '@/domain/backup/backup';
import { useHerdBook } from '@/herd-book/herd-book';
import { shareFile, sharePage } from '@/platform/share-file';
import { buildHerdReport } from '@/report/herd-report';
import { renderReportHtml } from '@/report/report-html';
import { renderReportWorkbook } from '@/report/report-workbook';
import { countOf } from '@/texts/quantities';
import { Button } from '@/ui/components/button';
import { Screen } from '@/ui/components/screen';
import { Text } from '@/ui/components/text';
import { space } from '@/ui/theme/scale';
import { themedStyles } from '@/ui/theme/theme';

const WORKBOOK_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function ReportScreen() {
  const styles = useStyles();
  const { notebook, today } = useHerdBook();
  const [hasFailed, setHasFailed] = useState(false);
  const report = buildHerdReport(notebook, today);
  const name = `rebanho-${fileNamePart(notebook.settings.farmName)}-${today}`;
  const send = async (work: () => Promise<void>) => {
    setHasFailed(false);
    try {
      await work();
    } catch {
      setHasFailed(true);
    }
  };
  return (
    <Screen title="Relatório">
      <Text>Para quem cuida do rebanho com você. Vai assinado com o ferro da fazenda e traz:</Text>
      <View style={styles.contents}>
        {report.tables.map(({ rows, title }) => (
          <View key={title} style={styles.line}>
            <Text variant="strong" style={styles.title}>
              {title}
            </Text>
            <Text tone="soft">{countOf(rows.length, 'linha', 'linhas')}</Text>
          </View>
        ))}
      </View>
      <View style={styles.buttons}>
        <Button
          label="Mandar em PDF"
          icon="file"
          size="corral"
          onPress={() => void send(() => sharePage(renderReportHtml(report), name))}
        />
        <Button
          label="Mandar em planilha"
          icon="list"
          tone="outline"
          size="corral"
          onPress={() =>
            void send(() =>
              shareFile({
                name: `${name}.xlsx`,
                mimeType: WORKBOOK_TYPE,
                content: renderReportWorkbook(report),
              }),
            )
          }
        />
        {hasFailed && (
          <Text variant="strong" tone="danger" role="alert">
            O relatório não saiu. Confira se há espaço no aparelho e tente de novo.
          </Text>
        )}
      </View>
    </Screen>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  contents: { marginVertical: space.xl },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.m,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  title: { flex: 1 },
  buttons: { gap: space.m },
}));
