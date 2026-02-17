# Regras do Projeto

## Stack Tecnologica
- React Native com Expo (SDK 54)
- TypeScript
- React Navigation (bottom tabs + native stacks)
- React Native Paper (Material Design 3)
- Zustand para state management
- expo-sqlite para banco de dados local

## Padroes de Codigo
- Modulos em `src/modules/<nome>/` com subpastas: `screens/`, `components/`, `hooks/`, `store/`, `services/`, `types/`
- Barrel exports via `index.ts` em cada modulo
- Navegacao centralizada em `src/app/navigation/`
- Tema compartilhado em `src/shared/theme/`
- Componentes reutilizaveis em `src/shared/components/`

## Area do Usuario (Obrigatorio)
Todo app deve incluir uma area de perfil do usuario acessivel via icone no header principal (Dashboard). Deve conter:

1. **Avatar** com iniciais do nome ou icone padrao
2. **Nome do usuario** - editavel e persistido
3. **Email do usuario** - editavel e persistido
4. **Seletor de tema** com 3 opcoes: Automatico (segue sistema), Claro, Escuro
5. **Botao de logout** para desconectar o usuario

### Implementacao do Tema
- Usar Zustand store com persistencia via AsyncStorage para salvar preferencia de tema
- O AppProviders deve respeitar a preferencia do usuario: se `auto`, usa `useColorScheme()`; senao, usa o valor escolhido
- Ambos os temas (claro e escuro) devem estar completos e funcionais
- Usar `SegmentedButtons` do React Native Paper para o seletor de tema

### Navegacao do Perfil
- Icone `account-circle` no `headerRight` da tab principal (Dashboard)
- Tela de perfil registrada no stack navigator raiz (acima das tabs)
- Deve ser acessivel de qualquer lugar do app via navegacao
