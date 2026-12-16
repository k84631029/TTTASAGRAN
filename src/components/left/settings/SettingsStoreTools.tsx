import type { ChangeEvent } from 'react';
import { memo, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { TtPriceRow, TtProduct, TtTemplate } from '../../../global/types';

import { selectSharedSettings } from '../../../global/selectors/sharedState';
import generateUniqueId from '../../../util/generateUniqueId';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Island, { IslandDescription, IslandTitle } from '../../gili/layout/Island';
import Row, { RowDividerInset } from '../../gili/layout/Row';
import Button from '../../ui/Button';
import InputText from '../../ui/InputText';
import TextArea from '../../ui/TextArea';

import styles from './SettingsStoreTools.module.scss';

type StateProps = {
  products?: TtProduct[];
  ucPrices?: TtPriceRow[];
  postTemplates?: TtTemplate[];
};

const SettingsStoreTools = ({ products, ucPrices, postTemplates }: StateProps) => {
  const { setSharedSettingOption } = getActions();

  const lang = useLang();

  const [editingProductId, setEditingProductId] = useState<string | undefined>();
  const [productTitle, setProductTitle] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [priceLabel, setPriceLabel] = useState('');
  const [priceValue, setPriceValue] = useState('');
  const [editingTemplateId, setEditingTemplateId] = useState<string | undefined>();
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateText, setTemplateText] = useState('');

  const resetTemplateForm = useLastCallback(() => {
    setEditingTemplateId(undefined);
    setTemplateTitle('');
    setTemplateText('');
  });

  const handleTemplateSave = useLastCallback(() => {
    const title = templateTitle.trim();
    const text = templateText.trim();
    if (!title || !text) return;

    const template: TtTemplate = { id: editingTemplateId || generateUniqueId(), title, text };
    const currentTemplates = postTemplates || [];
    setSharedSettingOption({
      postTemplates: editingTemplateId
        ? currentTemplates.map((item) => (item.id === editingTemplateId ? template : item))
        : [...currentTemplates, template],
    });
    resetTemplateForm();
  });

  const handleTemplateEdit = useLastCallback((template: TtTemplate) => {
    setEditingTemplateId(template.id);
    setTemplateTitle(template.title);
    setTemplateText(template.text);
  });

  const handleTemplateDelete = useLastCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSharedSettingOption({ postTemplates: postTemplates?.filter((item) => item.id !== id) });
    if (editingTemplateId === id) resetTemplateForm();
  });

  const resetProductForm = useLastCallback(() => {
    setEditingProductId(undefined);
    setProductTitle('');
    setProductPrice('');
    setProductDescription('');
  });

  const handleProductSave = useLastCallback(() => {
    const title = productTitle.trim();
    const price = productPrice.trim();
    if (!title || !price) return;

    const product: TtProduct = {
      id: editingProductId || generateUniqueId(),
      title,
      price,
      description: productDescription.trim() || undefined,
    };
    const currentProducts = products || [];
    setSharedSettingOption({
      storeProducts: editingProductId
        ? currentProducts.map((item) => (item.id === editingProductId ? product : item))
        : [...currentProducts, product],
    });
    resetProductForm();
  });

  const handleProductEdit = useLastCallback((product: TtProduct) => {
    setEditingProductId(product.id);
    setProductTitle(product.title);
    setProductPrice(product.price);
    setProductDescription(product.description || '');
  });

  const handleProductDelete = useLastCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSharedSettingOption({ storeProducts: products?.filter((item) => item.id !== id) });
    if (editingProductId === id) resetProductForm();
  });

  const handlePriceAdd = useLastCallback(() => {
    const label = priceLabel.trim();
    const price = priceValue.trim();
    if (!label || !price) return;

    setSharedSettingOption({
      storeUcPrices: [...(ucPrices || []), { id: generateUniqueId(), label, price }],
    });
    setPriceLabel('');
    setPriceValue('');
  });

  const handlePriceDelete = useLastCallback((id: string) => {
    setSharedSettingOption({ storeUcPrices: ucPrices?.filter((item) => item.id !== id) });
  });

  return (
    <>
      <IslandTitle>{lang('TtStoreCatalog')}</IslandTitle>
      <Island>
        {products?.map((product) => (
          <Row
            key={product.id}
            title={product.title}
            subtitle={product.price}
            after={(
              <Button
                round
                size="tiny"
                color="translucent"
                iconName="delete"
                ariaLabel={lang('Delete')}
                onClick={(e) => handleProductDelete(e, product.id)}
              />
            )}
            dividerInset={RowDividerInset.WideRegular}
            onClick={() => handleProductEdit(product)}
          />
        ))}
        <div className={styles.form}>
          <InputText
            value={productTitle}
            label={lang('TtStoreProductTitle')}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setProductTitle(e.target.value)}
          />
          <InputText
            value={productPrice}
            label={lang('TtStoreProductPrice')}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setProductPrice(e.target.value)}
          />
          <InputText
            value={productDescription}
            label={lang('TtStoreProductDescription')}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setProductDescription(e.target.value)}
          />
          <div className={styles.buttons}>
            <Button size="smaller" disabled={!productTitle.trim() || !productPrice.trim()} onClick={handleProductSave}>
              {lang(editingProductId ? 'TtStoreSave' : 'TtStoreAdd')}
            </Button>
            {editingProductId && (
              <Button size="smaller" color="translucent" onClick={resetProductForm}>
                {lang('Cancel')}
              </Button>
            )}
          </div>
        </div>
      </Island>

      <IslandTitle>{lang('TtStoreUcPrices')}</IslandTitle>
      <Island>
        {ucPrices?.map((row) => (
          <Row
            key={row.id}
            title={row.label}
            after={(
              <div className={styles.priceAfter}>
                <span className={styles.price}>{row.price}</span>
                <Button
                  round
                  size="tiny"
                  color="translucent"
                  iconName="delete"
                  ariaLabel={lang('Delete')}
                  onClick={() => handlePriceDelete(row.id)}
                />
              </div>
            )}
            dividerInset={RowDividerInset.WideRegular}
            isStatic
          />
        ))}
        <div className={styles.form}>
          <div className={styles.inline}>
            <InputText
              value={priceLabel}
              label={lang('TtStoreUcAmount')}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPriceLabel(e.target.value)}
            />
            <InputText
              value={priceValue}
              label={lang('TtStoreProductPrice')}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPriceValue(e.target.value)}
            />
          </div>
          <div className={styles.buttons}>
            <Button size="smaller" disabled={!priceLabel.trim() || !priceValue.trim()} onClick={handlePriceAdd}>
              {lang('TtStoreAdd')}
            </Button>
          </div>
        </div>
      </Island>
      <IslandDescription>{lang('TtStoreAbout')}</IslandDescription>

      <IslandTitle>{lang('TtPostTemplates')}</IslandTitle>
      <Island>
        {postTemplates?.map((template) => (
          <Row
            key={template.id}
            title={template.title}
            subtitle={template.text}
            after={(
              <Button
                round
                size="tiny"
                color="translucent"
                iconName="delete"
                ariaLabel={lang('Delete')}
                onClick={(e) => handleTemplateDelete(e, template.id)}
              />
            )}
            dividerInset={RowDividerInset.WideRegular}
            onClick={() => handleTemplateEdit(template)}
          />
        ))}
        <div className={styles.form}>
          <InputText
            value={templateTitle}
            label={lang('TtPostTemplateTitle')}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setTemplateTitle(e.target.value)}
          />
          <TextArea
            value={templateText}
            label={lang('TtPostTemplateText')}
            noReplaceNewlines
            onChange={(e) => setTemplateText(e.target.value)}
          />
          <div className={styles.buttons}>
            <Button
              size="smaller"
              disabled={!templateTitle.trim() || !templateText.trim()}
              onClick={handleTemplateSave}
            >
              {lang(editingTemplateId ? 'TtStoreSave' : 'TtStoreAdd')}
            </Button>
            {editingTemplateId && (
              <Button size="smaller" color="translucent" onClick={resetTemplateForm}>
                {lang('Cancel')}
              </Button>
            )}
          </div>
        </div>
      </Island>
      <IslandDescription>{lang('TtPostTemplatesAbout')}</IslandDescription>
    </>
  );
};

export default memo(withGlobal(
  (global): Complete<StateProps> => {
    const { storeProducts, storeUcPrices, postTemplates } = selectSharedSettings(global);

    return {
      products: storeProducts,
      ucPrices: storeUcPrices,
      postTemplates,
    };
  },
)(SettingsStoreTools));
